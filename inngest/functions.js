import prisma from "@/lib/prisma";
import { inngest } from "./client";

export const userCreation = inngest.createFunction(
  { id: "user-create" },
  { event: "clerk/user.created" },
  async ({ event }) => {
    const {data} = event;
    await prisma.user.create({
        data:{
            id: data.id,
            email:data.email_addresses[0].email_address,
            name: data.first_name + " " + data.last_name,
            image: data.image_url
        }
    })
  },
)

export const userUpdation= inngest.createFunction(
    { id: "user-update" },
    { event: "clerk/user.updated" },
    async ({ event }) => {
        const {data} = event;
        await prisma.user.update({
        where:{id: data.id},
        data:{
            email:data.email_addresses[0].email_address,
            name: data.first_name + " " + data.last_name,
            image: data.image_url,
        }
        })
    }
)

export const userDeletion= inngest.createFunction(
    { id: "user-delete" },
    { event: "clerk/user.deleted" },
    async ({ event }) => {
        const {data} = event;
        await prisma.user.delete({
        where:{id: data.id},
        })
    }
)
//Delete expired coupons

export const couponExpiration= inngest.createFunction(
    {id:"delete-coupon"},
    {event:"coupon.expired"},
    async({event , step})=>{
        const {data}= event
        const expireDate= new Date(data.expires_at)
        await step.sleepUntil("waiting-for-expiration" , expireDate)
        await step.run("delete-coupon-dataBase" , async()=>{
            await prisma.coupon.delete({where:{code:data.code}})
        })
    }
)
