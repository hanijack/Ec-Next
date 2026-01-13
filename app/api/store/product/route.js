import imagekit from "@/configs/imagekit";
import prisma from "@/lib/prisma";
import isSeller from "@/middlwares/isSeller";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";





export async function POST(req) {
    try {
        const { userId } = getAuth(req);
        const storeId = await isSeller(userId)
        console.log("storeId from isSeller:", storeId);

        if(!storeId){
            return NextResponse({error :"Unauthorized"}, {status:401});
        }
        const formData = await req.formData();

        const name = formData.get("name");
        const description = formData.get("description");
        const mrp = Number(formData.get("mrp")) 
        const price = Number(formData.get("price"))
        const category = formData.get("category");
        const images = formData.getAll("images");

        if(!name || !description || !mrp || !price || !category || images.length < 1){
            return NextResponse.json({message:"All fields are required"}, {status:400});
        }
        const imagesUrls = await Promise.all(images.map(async (image)=>{
            const buffer = Buffer.from(await image.arrayBuffer());
            const response = await imagekit.upload({
                file:buffer,
                fileName:image.name,
                folder:"products"
            })
            const url = imagekit.url({
                path: response.filePath,
                transformation:[
                    {quality:"auto"},
                    {format:"webp"},
                    {width:"1024"}
                ]
            })
            return url;
        }))
        await prisma.product.create({
            data:{
                name,
                description,
                mrp,
                price,
                category,
                images:imagesUrls,
                storeId:storeId
            }
        })
        return NextResponse.json({message:"Product created successfully"});
    } catch (error) {
        return NextResponse.json({error:error.code || error.message}, {status:400});
    }
}


export async function GET(req) {
    try {
        const {userId} = getAuth(req);
        const storeId = await isSeller(userId);
        if(!storeId){
            return NextResponse.json({error:"Unauthorized"}, {status:401});
        }
        const products = await prisma.product.findMany({
            where:{storeId},
            orderBy:{createdAt:"desc"}
        })
        return NextResponse.json({products});
    } catch (error) {
        return NextResponse.json({error:error.code || error.message}, {status:400});
    }
}