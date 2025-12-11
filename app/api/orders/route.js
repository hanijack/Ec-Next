import prisma from "@/lib/prisma"
import { PaymentMethod } from '@prisma/client';
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import Stripe from "stripe"



export async function POST(request){
    try {
        const {userId , has} = getAuth(request)
        if(!userId){
            return NextResponse.json({error:"Not Authorized"} , {status:401})
        }
        const {addressId , items , couponCode , paymentMethod} = await request.json()


        if(!addressId || !paymentMethod || !items || !Array.isArray(items) || items.length===0){
            return NextResponse.json({error:"Order details missing "}, {status:401})
        }
        let coupon = null 
        if(couponCode){
             coupon = await prisma.coupon.findUnique({
                where:{code:couponCode},
            })
            if(!coupon){
                return NextResponse.json({error:"Coupon not found "} , {status:400})
            }
        }
        if(couponCode && coupon.forNewUser){
            const userOrders = await prisma.order.findMany({where:{userId}})
            if(userOrders.length >0){
                return NextResponse.json({error:"Coupon only valid for new users"}, {status:400})
            }
        }
        const hasPlus = has({plan:"plus"})
        if(couponCode && coupon.forMember){
            if(!hasPlus){
                return NextResponse.json({error:"Coupon only valid for members"} , {status:400})
            }
        }
        const ordersByStore = new Map()
        for(const item of items){
            const product = await prisma.product.findUnique({where:{id:item.id}})
            const storeId = product.storeId
            if(!ordersByStore.has(storeId)){
                ordersByStore.set(storeId , [])
            }
            ordersByStore.get(storeId).push({...item , price:product.price})
        }
        let orderIds = []
        let fullAmount = 0
        let shippingFees = false
        for(const [storeId , sellerItems] of ordersByStore.entries()){
            let total = sellerItems.reduce((acc, item)=>acc+(item.price * item.quantity), 0)
            if(couponCode){
                total -= (total * coupon.discount) /100
            }
            if(!hasPlus && !shippingFees){
                total +=5
                shippingFees = true
            }
            fullAmount +=parseFloat(total.toFixed(2))
            const order = await prisma.order.create({

                data:{
                    userId,
                    storeId,
                    addressId,
                    total:parseFloat(total.toFixed(2)),
                    paymentMethod,
                    isCouponUsed:coupon ? true :false,
                    coupon:coupon ? coupon :{},
                    OrderItems:{
                        create:sellerItems.map(item => ({
                            productId:item.id , 
                            quantity:item.quantity,
                            price:item.price
                        }))
                    }
                }
            }
            )
            orderIds.push(order.id)
        }

        if(paymentMethod === "STRIPE"){
            const stripe = Stripe(process.env.STRIPE_SECRET_KEY)
            const origin = await request.headers.get("origin")

            const session = await stripe.checkout.sessions.create({
                payment_method_types:["card"],
                line_items:[{
                    price_data:{
                        currency:"usd",
                        product_data:{
                            name:"order"
                        },
                        unit_amount:Math.round(fullAmount * 100)
                    },
                    quantity:1
                }],
                expires_at:Math.floor(Date.now()/ 1000) +30 * 60 ,
                mode:"payment",
                success_url:`${origin}/loading?nextUrl=orders`,
                cancel_url:`${origin}/cart`,
                metadata:{
                    orderIds:orderIds.join(","),
                    userId,
                    appId:"ecnext"
                }
            })
            return NextResponse.json({session})
        }
        await prisma.user.update({
            where:{id:userId},
            data:{cart:{}}
        })
        return NextResponse.json({message:"Placed orders successfully"})
    } catch (error) {
        return NextResponse.json({error:error.code || error.message} , {status:400})
    }
}

export async function GET(request){
    try {
        const {userId , has} = getAuth(request)
        const orders = await prisma.order.findMany({
            where:{userId, OR:[
                {paymentMethod:PaymentMethod.COD},
                {AND :[{paymentMethod:PaymentMethod.STRIPE}, {isPaid:true}]}
            ]},
            include:{
                OrderItems:{include:{product:true}},
                address:true
            },
            orderBy:{createdAt :"desc"}
        })
        return NextResponse.json({orders})
    } catch (error) {
        return NextResponse.json({error:error.code || error.message} , {status:400})

    }
}