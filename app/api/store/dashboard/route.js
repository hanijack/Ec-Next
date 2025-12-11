import prisma from "@/lib/prisma";
import isSeller from "@/middlwares/isSeller";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";


export async function GET(request){
    try {
        const { userId } = getAuth(request);
        const storeId = await isSeller(userId);

        if(!storeId){
            return NextResponse.json({message:"Unauthorized"}, {status:401});
        }

        const orders = await prisma.order.findMany({
            where:{storeId},
        })
        const products= await prisma.product.findMany({
            where:{storeId},
        })
        const ratings = await prisma.rating.findMany({
            where:{productId :{in:products.map((product)=>product.id)}},
            include:{user:true, product:true}
        })

        const dashboardData = {
            totalEarnings: Math.round(orders.reduce((acc, order) => acc + order.total, 0)),
            totalOrders: orders.length,
            totalProducts: products.length,
            ratings,
        }

        return NextResponse.json({dashboardData});
    } catch (error) {
        return NextResponse.json({error:error.code || error.message}, {status:400});
    }
}