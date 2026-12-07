import { PressedKey } from "../types";
interface KeyPressesOptions {
    timeout?: number;
    maxItems?: number;
    enabled?: boolean;
}
export declare function useKeyPresses(options?: KeyPressesOptions): PressedKey[];
export {};
