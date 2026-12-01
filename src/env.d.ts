/// <reference types="vite/client" />
declare module 'scrollama' {
 export default function scrollama(): {setup(options:{step:string;offset?:number;progress?:boolean}): ReturnType<typeof scrollama>;onStepEnter(fn:(response:{index:number;element:HTMLElement;direction:string})=>void):ReturnType<typeof scrollama>;resize():void;destroy():void}
}
