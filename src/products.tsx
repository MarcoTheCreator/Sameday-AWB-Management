import { List, DataTable, NumberField } from 'react-admin';

export const ProductList = () => (
    <List>
        <DataTable>
            <DataTable.Col source="id" label="ID" />
            <DataTable.Col source="name" label="Nume" />
            <DataTable.Col source="price" label="Preț">
                <NumberField source="price" locales="ro" options={{ style: 'currency', currency: 'RON' }}/>
            </DataTable.Col>
            <DataTable.Col source="weight" label="Greutate" />
        </DataTable>
    </List>
);