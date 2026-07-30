import { Observable, throwError, of as _observableOf } from 'rxjs';
import { ApiException } from './api-exceptions';

export function throwException(
  message: string,
  status: number,
  response: string,
  headers: { [key: string]: any },
  result?: any,
): Observable<any> {
  if (result !== null && result !== undefined) return throwError(() => result);
  else
    return throwError(
      () => new ApiException(message, status, response, headers, null),
    );
}
export function blobToText(blob: any): Observable<string> {
  return new Observable<string>((observer: any) => {
    if (!blob) {
      observer.next('');
      observer.complete();
    } else {
      let reader = new FileReader();
      reader.onload = (event) => {
        observer.next((<any>event.target).result);
        observer.complete();
      };
      reader.readAsText(blob);
    }
  });
}

export class CommonFunctions {
  static convertStringToDate(date: string): Date {
    return new Date(Date.parse(date));
  }
  static convertDateToString(date: Date): string {
    let tm = date.getMonth() + 1;
    let month = tm < 10 ? `0${tm}` : tm;

    let td = date.getDate();
    let day = td < 10 ? `0${td}` : td;

    let year = date.getFullYear();
    let time = date.toLocaleTimeString('en-GB');

    let dateToStr = `${year}-${month}-${day}T${time}`;
    return dateToStr;
  }
  static convertObjectToJson(data: any): any {
    return this.json_and_object_builder(data);
  }
  static convertJsonToObject(data: any): any {
    return this.json_and_object_builder(data, true);
  }
  private static json_and_object_builder(
    data: any,
    isDateFromString: boolean = false,
  ): any {
    let jObj: any = {};
    Object.keys(data).forEach((key: string) => {
      if (data[key] instanceof Date) {
        jObj[key] = data[key] ? this.convertDateToString(data[key]) : null;
      } else if (key.toLocaleLowerCase().includes('date') && isDateFromString) {
        jObj[key] = data[key]
          ? this.convertStringToDate(data[key])
          : <any>undefined;
      } else if (Array.isArray(data[key])) {
        this.json_and_object_subitem_builder(key, data, jObj, isDateFromString);
      } else if (this.isObject(data[key])) {
        this.json_and_object_subitem_as_object_builder(
          key,
          data[key],
          jObj,
          isDateFromString,
        );
      } else {
        jObj[key] = data[key];
      }
    });
    return jObj;
  }
  private static json_and_object_subitem_builder(
    arrayKeyName: string,
    sourceObj: any,
    destinationObj: any,
    isDateFromString: boolean = false,
  ): any {
    let subItems = sourceObj[arrayKeyName];
    if (subItems.length > 0) {
      let haveKeys = this.isArrayContainsKeys(subItems);
      if (!haveKeys) {
        sourceObj[arrayKeyName] = [];
        sourceObj[arrayKeyName].push(...subItems);
      } else if (subItems.length > 0) {
        sourceObj[arrayKeyName] = [];
        for (let subItem of subItems) {
          let destSubObj: any = {};
          Object.keys(subItem).forEach((subKey: string) => {
            if (subItem[subKey] instanceof Date) {
              destSubObj[subKey] = subItem[subKey]
                ? this.convertDateToString(subItem[subKey])
                : null;
            } else if (
              subKey.toLocaleLowerCase().includes('date') &&
              isDateFromString
            ) {
              destSubObj[subKey] = subItem[subKey]
                ? this.convertStringToDate(subItem[subKey])
                : <any>undefined;
            } else if (Array.isArray(subItem[subKey])) {
              this.json_and_object_subitem_builder(
                subKey,
                subItem,
                destSubObj,
                isDateFromString,
              );
            } else if (this.isObject(subItem[subKey])) {
              this.json_and_object_subitem_as_object_builder(
                subKey,
                subItem[subKey],
                destSubObj,
                isDateFromString,
              );
            } else {
              destSubObj[subKey] = subItem[subKey];
            }
          });
          destinationObj[arrayKeyName].push(destSubObj);
        }
      } else sourceObj[arrayKeyName] = [];
    } else sourceObj[arrayKeyName] = [];
  }
  private static json_and_object_subitem_as_object_builder(
    keyName: string,
    sourceObj: any,
    destinationObj: any,
    isDateFromString: boolean = false,
  ): any {
    let jObj: any = {};
    Object.keys(sourceObj).forEach((key: string) => {
      if (sourceObj[key] instanceof Date) {
        jObj[key] = sourceObj[key]
          ? this.convertDateToString(sourceObj[key])
          : null;
      } else if (key.toLocaleLowerCase().includes('date') && isDateFromString) {
        jObj[key] = sourceObj[key]
          ? this.convertStringToDate(sourceObj[key])
          : <any>undefined;
      } else if (Array.isArray(sourceObj[key])) {
        this.json_and_object_subitem_builder(
          key,
          sourceObj,
          jObj,
          isDateFromString,
        );
      } else if (this.isObject(sourceObj[key])) {
        this.json_and_object_subitem_as_object_builder(
          key,
          sourceObj[key],
          jObj,
          isDateFromString,
        );
      } else {
        jObj[key] = sourceObj[key];
      }
    });
    destinationObj[keyName] = jObj;
  }
  private static isArrayContainsKeys(array: any): boolean {
    let dataTypes = ['string', 'number', 'boolean'];
    return (
      Array.isArray(array) &&
      !array.some((val) => typeof dataTypes.includes(val))
    );
  }
  private static isObject(item: any): boolean {
    if (item == null) return false;
    let type = typeof item;
    let val = type == 'object' && !Array.isArray(item);
    if (val) return true;
    return false;
  }
}
