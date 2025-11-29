import { createContext } from "react";


export const WebContext = createContext(null);

export  function WebState({children}) {

    const userString = sessionStorage.getItem("user");
    const user = userString?JSON.parse(userString):null

    return <WebContext.Provider value={{user}}>{children}</WebContext.Provider>
} 