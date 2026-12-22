import type { DetailedHTMLProps, HTMLAttributes } from "react";

type El = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
declare module "react" {
   
  namespace JSX {
    interface IntrinsicElements { "qa-greeter": El; "qa-outer": El; "qa-inner": El }
  }
}
