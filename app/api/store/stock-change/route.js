import prisma from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";





export async function POST(request){
    try {
        const { userId } = getAuth(request);
        const {proudctId} = await request.json();

        if( !proudctId){
            return NextResponse.json({message:"Product ID is required"}, {status:400});
        }
        const storeId = await isSeller(userId);
        if(!storeId){
            return NextResponse.json({message:"Unauthorized"}, {status:401});
        }
        const product = await prisma.product.findFirst({
            where:{id:proudctId , storeId}
        })
        if(!product){
            return NextResponse.json({message:"Product not found"}, {status:404});
        }
        await prisma.product.update({
            where:{id:proudctId},
            data:{inStock :!product.inStock}
        })
        
        return NextResponse.json({message:"Product status updated successfully"});
    } catch (error) {
        return NextResponse.json({error:error.code || error.message}, {status:400});
    }
}