export interface PaginationOptionIt {
 data: object[];
 meta: {
  page: number;
  per_page: number;
  total: number;
  last_page: boolean;
 };
}
