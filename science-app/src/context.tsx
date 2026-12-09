import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Progress, Question } from "./types";
export type AppContext = {
  p: Progress;
  setP: Dispatch<SetStateAction<Progress>>;
  go: (page: string) => void;
  finish: (id: string, score?: number, total?: number) => void;
  attempt: (
    q: Question,
    good: boolean,
    hints?: boolean,
    type?: Question["type"],
  ) => void;
};
export const Context = createContext<AppContext>(null!);
export const useApp = () => useContext(Context);
