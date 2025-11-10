import { IQuestion } from "./questionInterface";

export interface ISection {
 id: number;
 uuid: string;
 title: string;
 surveyUuid: string;
 createdAt: Date;
 updatedAt: Date;
 questions?: IQuestion[];
}
