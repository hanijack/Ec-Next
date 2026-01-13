import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";





export async function GET(req) {
    try {
        const {searchParams} = new URL(req.url);
        console.log(searchParams)
        const username = searchParams.get("username").toLowerCase();

        if(!username){
            return NextResponse.json({message:"Username is required"}, {status:400});
        }

        const store = await prisma.store.findFirst({
            where:{username , isActive:true},
            include:{Product:{include:{rating:true}}}
        })
        if(!store){
            return NextResponse.json({message:"Store not found"}, {status:404});
        }
        
        return NextResponse.json({store});
    } catch (error) {
        return NextResponse.json({error:error.code || error.message}, {status:400});
    }
}