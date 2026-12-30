import { getCurrentCart } from "@/lib/graphql/cart/actions";
import { getCurrentCustomer } from "@/lib/shopify/customer";
import HeaderClient from "./headerClient";

const Header = async () => {
  const [cart, customer] = await Promise.all([
    getCurrentCart(),
    getCurrentCustomer(),
  ]);
  return <HeaderClient cart={cart} customer={customer} />;
};

export default Header;