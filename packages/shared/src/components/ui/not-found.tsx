import Link from "next/link";
import { ArrowLeft, FileQuestion, Home } from "lucide-react";
import { Button } from "./button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./card";

export function NotFound({ goBack }: { goBack: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12 bg-background">
      <Card className="w-full max-w-md border-stone-200 shadow-sm rounded-[24px] overflow-hidden">
        <div className="h-2 bg-stone-900" />
        <CardHeader className="text-center pt-10">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-stone-100 rounded-full">
              <FileQuestion className="w-12 h-12 text-stone-900" />
            </div>
          </div>
          <CardTitle className="text-6xl font-black text-stone-900 mb-2">404</CardTitle>
          <h2 className="text-2xl font-bold text-stone-900 tracking-tight">Page Not Found</h2>
        </CardHeader>
        <CardContent className="text-center px-8 pb-8">
          <p className="text-stone-500 leading-relaxed">
            The page you&apos;re looking for doesn&apos;t exist or has been moved to a new location.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3 px-8 pb-10">
          <Button
            asChild
            className="w-full h-12 text-base font-medium rounded-xl shadow-sm transition-all hover:translate-y-[-1px] active:translate-y-[0px]"
          >
            <Link href="/" className="flex items-center justify-center gap-2">
              <Home className="w-4 h-4" />
              Return Home
            </Link>
          </Button>
          <Button
            variant="ghost"
            onClick={goBack}
            className="w-full h-12 text-stone-600 hover:text-stone-900 hover:bg-stone-50 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
