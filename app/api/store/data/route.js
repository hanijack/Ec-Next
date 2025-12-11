import prisma from "@/lib/prisma";





export async function GET(req) {
    try {
        const {serchParams} = new URL(req.url);
        const username = serchParams.get("username").toLowerCase();

        if(!username){
            return NextResponse.json({message:"Username is required"}, {status:400});
        }

        const store = await prisma.store.findFirst({
            where:{username , isActive:true},
            include:{product:{include:{rating:true}}}
        })
        if(!store){
            return NextResponse.json({message:"Store not found"}, {status:404});
        }
        
        return NextResponse.json({store});
    } catch (error) {
        return NextResponse.json({error:error.code || error.message}, {status:400});
    }
}