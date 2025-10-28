import { DataTable, EmailField, List } from 'react-admin';

export const ClientList = () => (
    <List>
        <DataTable>
            <DataTable.Col source="id" label="ID" />
            <DataTable.Col source="name" label="Nume" />
            <DataTable.Col source="phoneNumber" label="Telefon" />
            <DataTable.Col source="email" label="Adresă Email">
                <EmailField source="email" />
            </DataTable.Col>
            <DataTable.Col source="county" label="Județ" />
            <DataTable.Col source="city" label="Localitate" />
            <DataTable.Col source="address" label="Adresă" />
            <DataTable.Col source="postalCode" label="Cod Poștal" />
        </DataTable>
    </List>
);