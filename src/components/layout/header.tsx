import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex items-center">
          <Bot className="h-6 w-6 mr-2 text-primary" />
          <span className="font-bold">AccessAI Demo</span>
        </div>
        <nav className="flex flex-1 items-center space-x-1 sm:space-x-2 lg:space-x-4">
          <Button variant="ghost" asChild className="text-xs sm:text-sm">
            <a href="#">Home</a>
          </Button>
          <Button variant="ghost" asChild className="text-xs sm:text-sm">
            <a href="#">Demo Tour</a>
          </Button>
          <Button variant="ghost" asChild className="text-xs sm:text-sm">
            <a href="#">About</a>
          </Button>
          <Button variant="ghost" asChild className="text-xs sm:text-sm">
            <a href="#">Contact</a>
          </Button>
        </nav>
      </div>
    </header>
  );
}
