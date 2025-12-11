import prisma from "@/lib/prisma";




const isSeller = async (userId) =>{
    try {
        const user = await prisma.user.findUnique({
            where:{id:userId},
            include:{store:true}
        })
    
        if(user.store && user.store.status==="approved"){
            return user.store.id
        }
    } catch (error) {
        return false
    }
}

export default isSeller;