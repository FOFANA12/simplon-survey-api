import { IOption } from "./optionInterface";

export interface IQuestion {
 id: number;
 uuid: string;
 title: string;
 type: string;
 isRequired: boolean;
 maxRating?: number | null;
 trueLabel?: string | null;
 falseLabel?: string | null;
 sliderMin?: number | null;
 sliderMax?: number | null;
 sectionUuid: string;
 options?: IOption[];
 createdAt: Date;
 updatedAt: Date;
}
