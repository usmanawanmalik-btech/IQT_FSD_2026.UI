import { CommonFunctions } from '../shared/globle-funtions';

export class ApiResponse<T> {
  data?: T | null;
  isError: boolean = false;
  errorCode: string = '';
  errorMessage: string = '';
  errorResolution: string = '';
  isSuccess: boolean = false;
  successMessage: string = '';
  isFailed: boolean = false;
  validationMessages?: string[] | null;
}

export class PageListVM<T> {
  currentPage: number = 1;
  totalPages: number = 0;
  pageSize: number = 10;
  totalCount: number = 0;
  hasPrevious: boolean = false;
  hasNext: boolean = false;
  items?: T[] | null;
}

export class DateFilterVM {
  //0 = Between Date, 1 = Current Month, 2 = Any Month, 3 = Yearly
  dateMode: number = 0;
  month: number = new Date().getMonth() + 1;
  year: number = new Date().getFullYear();
  fromDate: string = '';
  toDate: string = '';

  yyyy_mm?: string | null;

  static init_dateFilter(): DateFilterVM {
    let mm = (new Date().getMonth() + 1).toString();
    let yy = new Date().getFullYear();
    let mm_len = mm.length;

    let yyyy_mm = `${yy}-${mm}`;
    if (mm_len < 2) yyyy_mm = `${yy}-0${mm}`;

    let dateFilter: DateFilterVM = {
      dateMode: 2,
      month: Number.parseInt(mm),
      year: yy,
      yyyy_mm: yyyy_mm,
      fromDate: '',
      toDate: '',
    };
    return dateFilter;
  }
}

export class BaseSearchVM {
  id?: number = 0;
  wildCard?: string = '';
  pageSize?: number = 50;

  currentPage?: number = 1;
  totalPages?: number = 0;
  totalRows?: number = 0;
  noOfRows?: number = 0;

  clientId?: number | null;
  companyId?: number | null;
  branchId?: number | null;
  locationId?: number | null;
  financialYearId?: number | null;

  dateFilter?: DateFilterVM | null;
}

export interface IBaseVM {
  isStatus?: number;
  inActive?: boolean;
  inActiveStatus?: string;
  arInActiveStatus?: string;
  isAdded?: boolean;
  isModified?: boolean;
  isDeleted?: boolean;

  clientId?: number;
  companyId?: number;
  branchId?: number;
  locationId?: number;
  financialYearId?: number;

  isDisabled?: boolean;
}

export class BaseVM implements IBaseVM {
  isStatus?: number;
  inActive?: boolean;
  inActiveStatus?: string;
  arInActiveStatus?: string;

  isAdded?: boolean;
  isModified?: boolean;
  isDeleted?: boolean;

  clientId?: number;
  companyId?: number;
  branchId?: number;
  locationId?: number;
  financialYearId?: number;

  isDisabled?: boolean;
  isChecked?: boolean;
}

export class TBaseVM<T> extends BaseVM {
  static objectToJson<T>(obj: T): T {
    let newObj = CommonFunctions.convertObjectToJson(obj) as T;
    return newObj;
  }
  static jsonToObject<T>(json: any): T {
    let obj = CommonFunctions.convertJsonToObject(json) as T;
    return obj;
  }
}

export class ReportBlob {
  contentType?: string;
  enableRangeProcessing?: boolean;
  fileContents?: string;
  fileDownloadName?: string;
}

export class ReportVM<T> {
  items?: T[] | null;
  reportBlobs?: ReportBlob[] | null;
}
