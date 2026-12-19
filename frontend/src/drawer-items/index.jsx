import sales from './sales';
import insights from './insights';
import business from './business';

const filterChildrenByRole = (menu, operatorRole) => {
  return {
    ...menu,
    children: menu.children.filter((item) => {
      if (!item.roles) return true;
      return item.roles.includes(operatorRole);
    })
  };
};

const filterByRole = (items) => {
  const operatorRole = localStorage.getItem("dccove_app_operatorRole");
  if (!operatorRole) return [];
  const filteredItems = items.map(item => filterChildrenByRole(item, operatorRole)).filter(Boolean);
  return filteredItems.filter(item => item.children?.length > 0);
};

export function getDrawerItems() {
  return {
    items: filterByRole([sales, insights, business])
  };
}

export default getDrawerItems;
