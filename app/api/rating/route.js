import prisma from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";


export async function POST(request){
    try {
        const {userId} = getAuth(request)
        const {orderId , productId , rating , review}= await request.json()
        const order = await prisma.order.findUnique({
            where:{id:orderId , userId}
        })
        if(!order){
            return NextResponse.json({error:"Order not found "} , {status:404})
        }
        const isRated = await prisma.rating.findFirst({where:{productId , orderId}})
        if(isRated){
            return NextResponse.json({error:"You have rated this product before"} , {status:400})
        }
        const response = await prisma.rating.create({
            data:{userId , productId , rating , review , orderId}
        })
        return NextResponse.json({message:"Added rating successfully" , rating:response})
    } catch (error) {
        return NextResponse.json({error:error.code || error.message} , {status:400})
    }
}



export async function GET(request){
    try {
        const {userId} = getAuth(request)
        if(!userId){
            return NextResponse.json({error:"Not Authorized"}, {status:401})
        }

        const ratings = await prisma.rating.findMany({
            where:{userId}
        })
        return NextResponse.json({ratings})
    } catch (error) {
        return NextResponse.json({error:error.code || error.message} , {status:400})

    }

}

