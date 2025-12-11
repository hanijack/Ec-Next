import prisma from "@/lib/prisma";
import isSeller from "@/middlwares/isSeller";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";



export async function GET(request){


    try {
        
        const { userId } = getAuth(request);
        const Seller = await isSeller(userId);
        
        if(!Seller){
            return NextResponse.json({message:"Unauthorized"}, {status:401});
        }
    
        const sellerInfo = await prisma.store.findUnique({
            where:{userId},
        })
        return NextResponse.json({isSeller:true, sellerInfo});
    } catch (error) {
        return NextResponse.json({error:error.code || error.message}, {status:400});
    }

}