import { ProductSortField, ProductSortOrder } from './IProduct';
// поиск и категория в API не совмещаются, поэтому в query оба поля,
// но применяться будет только одно из них (приоритет у поиска)
export interface IProductQuery {
  search: string;
  category: string | null;
  skip: number;
  pageSize: number;
  sortField: ProductSortField;
  sortOrder: ProductSortOrder;
}