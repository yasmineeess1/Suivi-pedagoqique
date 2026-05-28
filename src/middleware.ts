import { auth } from "@/src/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;


  const isStudentRoute = req.nextUrl.pathname.startsWith("/student");
  const isTeacherRoute = req.nextUrl.pathname.startsWith("/teacher");
  const isSupervisorRoute = req.nextUrl.pathname.startsWith("/supervisor"); 
  const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");

  
  if (
    (isStudentRoute || isTeacherRoute || isSupervisorRoute || isAdminRoute) &&
    !isLoggedIn
  ) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  
  if (isLoggedIn) {
    

    if (role === "STUDENT" && (isTeacherRoute || isSupervisorRoute || isAdminRoute)) {
      return NextResponse.redirect(new URL("/student", req.nextUrl));
    }

   
    if (role === "TEACHER" && (isStudentRoute || isSupervisorRoute || isAdminRoute)) {
      return NextResponse.redirect(new URL("/teacher", req.nextUrl));
    }


    if (role === "SURVEILLANT" && (isStudentRoute || isTeacherRoute || isAdminRoute)) {
      return NextResponse.redirect(new URL("/supervisor", req.nextUrl));
    }

   
    if (role === "ADMIN" && (isStudentRoute || isTeacherRoute || isSupervisorRoute)) {
      return NextResponse.redirect(new URL("/admin", req.nextUrl));
    }
  }

  return NextResponse.next();
});


export const config = {
  matcher: [
    "/student/:path*",
    "/teacher/:path*",
    "/supervisor/:path*", 
    "/admin/:path*",
  ],
};