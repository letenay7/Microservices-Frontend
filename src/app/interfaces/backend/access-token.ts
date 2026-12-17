import { JwtPayload } from "jwt-decode";

export interface AccessToken extends JwtPayload {
    username: string
    roles: string[]
}
