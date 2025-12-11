import prisma from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";



export async function POST(request){
    try {
        const {userId , has} = getAuth(request)
        const {code} = await request.json()

        const coupon = await prisma.coupon.findUnique({
            where:{code:code.toUpperCase()},
            expiresAt:{gt:new Date()}
        })
        

        if(!coupon){
            return NextResponse.json({error:"Coupon not found"}, {status:404})
        }
        if(coupon.forNewUser){
            const userOrders = await prisma.order.findMany({where:{userId}})
            if(userOrders.length > 0){
                return NextResponse.json({error:"Coupon is valid only for new users"} , {status:400})
            }
        }
        if(coupon.forMember){
            const hasPlus = has({plan:"plus"})
            if(!hasPlus){
                return NextResponse.json({error:"Coupon is available only for members"},{status:400})
            }
        }
        return NextResponse.json({coupon})
    } catch (error) {
        return NextResponse.json({error:"Coupon not found "} , {status:404})
    }
}