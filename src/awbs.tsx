import axios from 'axios';
import { AutocompleteInput, Button, Create, DataTable, DateInput, List, ReferenceInput, SelectInput, SimpleForm, useGetMany, useGetOne, useNotify, useRecordContext, useRedirect } from 'react-admin';
import { useState } from 'react';

const awbFilter = [
    <DateInput source="createdOn" alwaysOn />
];

const DownloadButton = () => {
    const record = useRecordContext();
    if (!record) return null;

    const downloadAwb = async () => {
        const awbNumber = record.awbNumber;
        const url = `/api/awb/download/${awbNumber}/A4/pdf/attachment`;

        try {
            const response = await axios.get(url, {
                responseType: 'blob',
                headers: {
                    'X-Auth-Token': localStorage.getItem("auth-token")
                }
            });

            const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
            const fileUrl = window.URL.createObjectURL(pdfBlob);
            const link = document.createElement('a');
            link.href = fileUrl;
            link.setAttribute("download", `AWB_${awbNumber}.pdf`);
            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(fileUrl);

        } catch (error) {
            console.error("Download failed: ", error);
            throw new Error("Error downloading AWB");
        }
    };

    return (
        <Button label="Descarcă AWB" onClick={downloadAwb} />
    );
}

export const awbsList = () => (
    <List filters={awbFilter}>
        <DataTable>
            <DataTable.Col source="awbNumber" label="AWB" />
            <DataTable.Col source="awbStatus" label="Status" />
            <DataTable.Col source="serviceName" label="Serviciu" />
            <DataTable.Col source="recipientName" label="Nume destinatar" />
            <DataTable.Col source="recipientAddress" label="Adresă destinatar" />
            <DataTable.Col source="recipientCounty" label="Județ destinatar" />
            <DataTable.Col source="recipientCity" label="Localitate destinatar" />
            <DataTable.Col source="recipientPhone" label="Telefon destinatar" />
            <DataTable.Col source="clientObservations" label="Observații" />
            <DataTable.Col source="cashOnDelivery" label="Ramburs" />
            <DataTable.Col>
                <DownloadButton />
            </DataTable.Col>
        </DataTable>
    </List>
);

export const AwbCreate = () => {
    const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
    const [showClientPreview, setShowClientPreview] = useState(false);
    const [showProductPreview, setShowProductPreview] = useState(false);

    const { data: clientData } = useGetOne('clients', { id: selectedClientId });
    const { data: productData } = useGetOne('products', { id: selectedProductId });

    const notify = useNotify();
    const redirect = useRedirect();

    const onSuccess = () => {
        notify('AWB creat cu succes!');
        redirect('list', 'client-awb-list');
    }

    const handleClientChange = (choice: any) => {
        if (!choice) return;
        setSelectedClientId(choice);
        setShowClientPreview(true);
    };

    const handleProductChange = (choice: any) => {
        if (!choice) return;
        setSelectedProductId(choice);
        setShowProductPreview(true);
    };

    return (
        <Create mutationOptions={{ onSuccess }}>
            <SimpleForm>
                <ReferenceInput source="clientId" reference="clients">
                    <AutocompleteInput
                        onChange={handleClientChange}
                        optionText={(record) => `${record.name} (${record.email})`}
                        sx={{ width: '30%' }}
                    />
                </ReferenceInput>
                <div className='create-awb-info-preview' style={{ display: showClientPreview ? 'flex' : 'none', gap: '20px' }}>
                    <div className='create-awb-info-preview-first-column'>
                        <p>Nume: {clientData?.name}</p>
                        <p>Telefon: {clientData?.phoneNumber}</p>
                        <p>Adresă e-mail: {clientData?.email}</p>
                    </div>
                    <div className='create-awb-info-preview-second-column'>
                        <p>Județ: {clientData?.county}</p>
                        <p>Localitate: {clientData?.city}</p>
                        <p>Adresă: {clientData?.address}</p>
                        <p>Cod poștal: {clientData?.postalCode}</p>
                    </div>
                </div>

                <ReferenceInput source="productId" reference="products">
                    <AutocompleteInput
                        onChange={handleProductChange}
                        optionText={(record) => `${record.name} (${record.price} RON)`}
                        sx={{ width: '30%' }}
                    />
                </ReferenceInput>
                <div className='create-awb-info-preview' style={{ display: showProductPreview ? 'flex' : 'none', gap: '20px' }}>
                    <div className='create-awb-info-preview-first-column'>
                        <p>Nume: {productData?.name}</p>
                        <p>Preț: {productData?.price} RON</p>
                        <p>Greutate: {productData?.weight} kg</p>
                    </div>
                </div>

                <ReferenceInput source="pickupPointId" reference="client/pickup-points">
                    <AutocompleteInput
                        optionText={(record) => `${record.alias} (ID: ${record.id})`}
                        sx={{ width: '30%' }}
                    />
                </ReferenceInput>

                <SelectInput
                    source="service"
                    choices={[{ id: '7', name: '24H' }]}
                    sx={{ width: '30%' }}
                />
            </SimpleForm>
        </Create>
    );
};