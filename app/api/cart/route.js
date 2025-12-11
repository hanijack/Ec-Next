import prisma from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";





export async function POST(request){
    try {
        const {userId} = getAuth(request)
        const {cart} = await request.json()

        await prisma.user.update({
            where:{id:userId},
            data:{cart:cart}
        })
        return NextResponse.json({message:"Updated Cart"})
    } catch (error) {
        return NextResponse.json({error:error.message || error.error} , {status:400})
    }
}



export async function GET(request){
    try {
        const {userId} = getAuth(request)

const user = await prisma.user.findUnique({
    where:{id:userId}
})
        return NextResponse.json({cart:user.cart})
    } catch (error) {
        return NextResponse.json({error:error.message || error.error} , {status:400})
    }
}