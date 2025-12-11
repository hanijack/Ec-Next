import { inngest } from "@/inngest/client";
import prisma from "@/lib/prisma";
import authAdmin from "@/middlwares/authAdmin";
import { getAuth } from "@clerk/nextjs/server";
import {  NextResponse } from "next/server";



export async function POST(request){
    try {
        const {userId} = getAuth(request)
        const isAdmin = await authAdmin(userId)

        if(!isAdmin){
            return NextResponse.json({error:"Not Authorized"} , {status:401})
        }
        const {coupon} = await request.json()
        coupon.code= coupon.code.toUpperCase()
        await prisma.coupon.create({data:coupon}).then(async (coupon) => {
            await inngest.send({
                name:"coupon.expired",
                data:{
                    code:coupon.code,
                    expires_at:coupon.expiresAt
                }
            })
        })

        return NextResponse.json({message:"Added coupon"})
    } catch (error) {
        return NextResponse.json({error:error.code || error.message} , {status:400})
    }
}

export async function DELETE(params) {
    try {
          const {userId} = getAuth(request)
        const isAdmin = await authAdmin(userId)

        if(!isAdmin){
            return NextResponse.json({error:"Not Authorized"} , {status:401})
        }
        const {searchParams}= request.nextUrl
        const code = searchParams.get("code")
        await prisma.coupon.delete({where:{code}})
        return NextResponse.json({message:'Deleted coupon'})
    } catch (error) {
        return NextResponse.json({error:error.code || error.message} , {status:400})

    }
}

export async function GET(request) {
      try {
         const {userId} = getAuth(request)
          const isAdmin = await authAdmin(userId)
  
          if(!isAdmin){
              return NextResponse.json({error:"Not Authorized"} , {status:401})
          }
          const coupons = await prisma.coupon.findMany({})
          return NextResponse.json({coupons})
      } catch (error) {
        return NextResponse.json({error:error.code || error.message} , {status:400})
      }
}