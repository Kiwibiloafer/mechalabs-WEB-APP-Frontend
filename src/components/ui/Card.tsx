import * as React from "react";
import { cn } from "@/utils/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  shadow?: "sm" | "md" | "lg" | "xl" | "none";
  padding?: "none" | "sm" | "md" | "lg";
  bordered?: boolean;
}

const shadowStyles = {
  none: "",
  sm: "shadow-[2px_2px_0px_#000]",
  md: "shadow-[4px_4px_0px_#000]",
  lg: "shadow-[6px_6px_0px_#000]",
  xl: "shadow-[8px_8px_0px_#000]",
};

const paddingStyles = {
  none: "",
  sm: "p-3",
  md: "p-5",
  lg: "p-7",
};

export function Card({
  shadow = "md",
  padding = "md",
  bordered = true,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "bg-white",
        bordered && "border-2 border-black",
        shadowStyles[shadow],
        paddingStyles[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// Card sub-components
Card.Header = function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between border-b-2 border-black pb-3 mb-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

Card.Title = function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-sm font-bold uppercase tracking-widest text-black",
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
};

Card.Body = function CardBody({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(className)} {...props}>
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-end border-t-2 border-black pt-3 mt-4 gap-3",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
