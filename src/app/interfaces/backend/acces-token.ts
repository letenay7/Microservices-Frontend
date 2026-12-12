import { JwtPayload } from "jwt-decode";

export interface AccesToken extends JwtPayload {
    username: string
    roles: string[]
}
