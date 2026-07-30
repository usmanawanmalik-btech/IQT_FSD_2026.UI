import { BaseSearchVM, PageListVM, TBaseVM } from './base.models';

export class UserTaskVM extends TBaseVM<UserTaskVM> {
  taskId?: number | null;
  title?: string | null;
  description?: string | null;
  completed?: boolean | null;
}

export class UserTaskSearchCriteriaVM extends BaseSearchVM {
  statusFilter?: string | null;
}
export class UserTaskPageList extends PageListVM<UserTaskVM> {}
