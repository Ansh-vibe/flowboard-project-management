import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"Flowboard — The first truly intelligent Project Management",description:"Plan projects, move tasks on a real kanban board, and see progress from real data."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
