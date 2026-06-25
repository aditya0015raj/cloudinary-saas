import type { Metadata } from "next";
import { ClerkProvider} from '@clerk/nextjs'
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
//import React from 'react'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="cup-cake">
      <body>
        <ClerkProvider>{children}</ClerkProvider>
      </body>
    </html>
  )
}