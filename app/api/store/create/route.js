import imagekit from "@/configs/imagekit";
import prisma from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";




export async function POST(req) {
    try {
        const { userId } = getAuth(req);
        const formData = await req.formData();


        const name = formData.get("name");
        const username = formData.get("username");
        const address = formData.get("address");
        const contact = formData.get("contact");
        const discription = formData.get("description");
        const email = formData.get("email");
        const image = formData.get("image");



        if( !name || !username || !address || !contact || !discription || !email || !image){
            return NextResponse.json({message:"All fields are required"}, {status:400});
        }

        const store = await prisma.store.findFirst({
            where:{userId}
        })
        if(store){
            return NextResponse.json({message:"Store already exists"}, {status:400});
        }
        const userAvailabe = await prisma.store.findFirst({
            where:{username:username.toLowerCase()}
        })
        if(userAvailabe){
            return NextResponse.json({message:"Username already taken"}, {status:400});
        }


        const buffer = Buffer.from(await image.arrayBuffer());
        const response = await imagekit.upload({
            file:buffer, 
            fileName:image.name,
            folder:"stores"
        })

        const optimizedImage = imagekit.url({
            path: response.filePath,
            transformation:[
                {quality:"auto"},
                {format:"webp"},
                {width:"520"}
            ]        })

       const newStore= await prisma.store.create({
            data:{
                name,
                username:username.toLowerCase(),
                address,
                contact,
                discription,
                email,
                userId,
                logo:optimizedImage
            }
        })
        await prisma.user.update({
            where:{id:userId},
            data:{store:{connect:{id:newStore.id}}}
        })

        return NextResponse.json({message:"Store created , waiting for approval"});
    } catch (error) {
        return NextResponse.json({error:error.code || error.meassage },{status:400});
    }
}

export async function GET(req) {
    try {
        const { userId } = getAuth(req);
        
        const store = await prisma.store.findFirst({
            where:{userId}
        })
        if(store){
            return NextResponse.json({status:store.status});
        }
        return NextResponse.json({status:"not registered"})
    } catch (error) {
        return NextResponse,json({error:error.code || error.meassage },{status:400});

    }
}

