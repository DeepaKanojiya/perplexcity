  import axios from "axios";


  const api =  axios.create({
    baseURL:"http://localhost:8080/api/chats",
    withCredentials:true
  })


 export async function  sendMessage({message,chatId}){
    const response = await api.post("/message",{message , chat: chatId})
    return response.data
 } 

 export async function  getchats(){
    const response = await api.get("/")
    return response.data
 }

 export async function getMessages({chatId}){
    const response = await api.get(`/message/${chatId}`)
    return response.data
 }

 export async function deleteChat({chatId}){
    const response= await api.delete(`/delete/${chatId}`)
    return response.data
 }


