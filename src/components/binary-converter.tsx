"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Binary } from "lucide-react";

export default function BinaryConverter() {
  const [binaryInput, setBinaryInput] = useState("");
  const [grayCode, setGrayCode] = useState("");
  const [resultKey, setResultKey] = useState(0);
  const { toast } = useToast();

  const binaryToGray = (binary: string): string => {
    if (!binary) return "";
    let gray = binary[0];
    for (let i = 1; i < binary.length; i++) {
      gray += (Number(binary[i - 1]) ^ Number(binary[i])).toString();
    }
    return gray;
  };

  const handleConvert = () => {
    const binaryRegex = /^[01]+$/;

    if (!binaryInput.trim()) {
      toast({
        title: "Input Required",
        description: "Please enter a binary number to convert.",
        variant: "destructive",
      });
      setGrayCode("");
      return;
    }

    if (!binaryRegex.test(binaryInput)) {
      toast({
        title: "Invalid Input",
        description: "Please enter a valid binary number (only 0s and 1s).",
        variant: "destructive",
      });
      setGrayCode("");
      return;
    }

    const convertedCode = binaryToGray(binaryInput);
    setGrayCode(convertedCode);
    setResultKey(prevKey => prevKey + 1); // To re-trigger animation
  };

  return (
    <Card className="w-full max-w-md shadow-2xl">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary text-primary-foreground rounded-full p-3 w-fit mb-4">
          <Binary className="h-8 w-8" />
        </div>
        <CardTitle className="text-3xl font-bold tracking-tight">Binary to Gray Converter</CardTitle>
        <CardDescription className="text-muted-foreground pt-2">
          Enter a binary number and see the magic of conversion.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Input
              id="binary-input"
              placeholder="e.g. 101101"
              value={binaryInput}
              onChange={(e) => setBinaryInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleConvert()}
              className="text-center text-lg h-12"
              aria-label="Binary Input"
            />
          </div>
          <Button 
            onClick={handleConvert} 
            className="w-full h-12 text-lg font-semibold bg-accent text-accent-foreground hover:bg-accent/90"
          >
            Convert
          </Button>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-center justify-center p-6 min-h-[120px]">
        {grayCode && (
          <div key={resultKey} className="text-center animate-in fade-in-50 slide-in-from-bottom-5 duration-500 w-full">
            <p className="text-sm text-muted-foreground">Gray Code Result:</p>
            <p className="text-4xl font-bold tracking-widest text-primary break-all" aria-live="polite">
              {grayCode}
            </p>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
