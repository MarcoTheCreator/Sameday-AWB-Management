import { Admin, Resource } from "react-admin";
import { Layout } from "./Layout";
import { dataProvider } from "./dataProvider";
import UserIcon from "@mui/icons-material/Group";
import InventoryIcon from "@mui/icons-material/Inventory";
import PlaceIcon from '@mui/icons-material/Place';
import { Dashboard } from "./Routes/Dashboard";
import { authProvider } from "./authProvider";
import { pickupPoints } from "./Routes/pickupPoints";
import { AwbCreate, awbsList } from "./Routes/awbs";
import { ProductList } from "./Routes/products";
import { ClientList } from "./Routes/clients";
import { myTheme } from "./myTheme";


export const App = () => (
  <Admin authProvider={authProvider} layout={Layout} dataProvider={dataProvider} dashboard={Dashboard} theme={myTheme}>
    <Resource name="client-awb-list" list={awbsList} create={AwbCreate} options={{label: "AWB-uri"}}/>
    <Resource name="client/pickup-points" list={pickupPoints} icon={PlaceIcon} options={{label: "Puncte Ridicare"}}/>
    <Resource name="products" list={ProductList} icon={InventoryIcon} options={{label: "Produse"}}/>
    <Resource name="clients" list={ClientList} icon={UserIcon} options={{label: "Clienți"}}/>
  </Admin>
);