import { useQuery } from "@tanstack/react-query";
import type { GroupProps } from "../types";

export const useGroupsActions = () => {

    let groupsList: GroupProps[] = [{ id: 1, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbWVAh11FMLtPBMML2fscSPd0pMJWRNj4UINpxWsTWqQ&s" }]

    const { data } = useQuery({
        queryKey: ['groupsList'],
        queryFn: async () => {
            const response = await fetch("/groups/", {
                method: "GET",
                credentials: "include",
            });

            if (response.ok) {
                return await response.json();
            }
        }
    })

    const searchMessageHandler = () => {
        return;
    }

    const closeSearchHandler = () => {
        return;
    }

    if (data) {
        groupsList.push.apply(groupsList, data.groups);
        console.log(groupsList);
    }

    return {
        groupsList,
        searchMessageHandler,
        closeSearchHandler,
    }
}