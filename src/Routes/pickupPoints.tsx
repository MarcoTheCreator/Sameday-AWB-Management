import { ArrayField, BooleanField, ChipField, DataTable, List, SingleFieldList } from 'react-admin';

export const pickupPoints = () => (
    <List>
        <DataTable>
            <DataTable.Col source="id" />
            <DataTable.Col source="alias" label="Nume"/>
            <DataTable.Col source="address" label="Adresă"/>
            <DataTable.Col source="cutOff" label="Oră închidere"/>
            <DataTable.Col source="defaultPickupPoint" label="Punct implicit">
                <BooleanField source="defaultPickupPoint" />
            </DataTable.Col>
            <DataTable.Col source="status" label="Status activ">
                <BooleanField source="status" />
            </DataTable.Col>
        </DataTable>
    </List>
);