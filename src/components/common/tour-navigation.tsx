import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface TourNavigationProps {
  onNext: () => void;
  onPrev: () => void;
}

export function TourNavigation({ onNext, onPrev }: TourNavigationProps) {
  return (
    <div className="mt-8 flex justify-between">
      <Button variant="outline" onClick={onPrev}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Previous
      </Button>
      <Button onClick={onNext}>
        Next
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
