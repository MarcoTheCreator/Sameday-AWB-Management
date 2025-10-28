import axios from 'axios';
import { AutocompleteInput, Button, Create, DataTable, DateInput, Form, List, NumberInput, ReferenceInput, SaveButton, SelectInput, SimpleForm, TextInput, useCreate, useFormGroupContext, useGetMany, useGetOne, useNotify, useRecordContext, useRedirect } from 'react-admin';
import { useState } from 'react';
import FormWizard from "react-form-wizard-component";
import "react-form-wizard-component/dist/style.css";
import { Card, CardContent, CardHeader, CardMedia, Radio, RadioGroup } from '@mui/material';
import HouseIcon from '@mui/icons-material/House';
import AllInboxIcon from '@mui/icons-material/AllInbox';
import { FormProvider, useForm, useFormContext } from 'react-hook-form';
import ArchiveIcon from '@mui/icons-material/Archive';
import { error } from 'console';


const awbFilter = [
    <DateInput source="createdOn" alwaysOn />,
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

const currentDateFormatted = (): string => {
    const currentDate = new Date();
    const day = currentDate.getDate();
    const month = currentDate.toLocaleDateString('eng-US', { month: 'short' })
    const year = currentDate.getFullYear();

    const formattedDate = `${day}-${month}-${year}`;
    return formattedDate;
}

export const awbsList = () => (
    <List filters={awbFilter} filterDefaultValues={{ createdOn: currentDateFormatted() }}>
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
    const [oohName, setOohName] = useState<string | null>(null);
    const [nextTabPage, setNextTabPage] = useState<number | null>(null);

    const { data: clientData } = useGetOne('clients', { id: selectedClientId });
    const { data: productData } = useGetOne('products', { id: selectedProductId });
    const [create] = useCreate();

    const methods = useForm();
    const { setValue } = methods;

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

    const handleComplete = () => {
        const data = methods.getValues();
        create('client-awb-list', {data}, 
            {
                onSuccess: () => {
                    notify('AWB generat cu succes!');
                    redirect('list' ,'client-awb-list');
                },

                onError: (error) => {
                    notify(`Eroare: ${error}`, {type: 'error'});
                }

            }
        );   
    };

    const tabChanged = ({
        prevIndex,
        nextIndex,
    }: {
        prevIndex: number;
        nextIndex: number;
    }) => {
        console.log(prevIndex, nextIndex);
    };

    const isServiceSelected = (): boolean => {
        const service = methods.getValues('service');
        if(service == null) {
            console.log('kkkk')
            return false;
        }
        console.log(service)

        return true;
    }

    const tabChangeErrMsg = () => {
        notify('Te rugăm să alegi opțiunea dorită!', {type: 'error'});
    }

    const handleServiceInput = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setValue('service', value === 'check-address' ? '7' : '15');

        if (value === 'check-easybox') {

            const clientId = "e3aff034-224d-4af3-8520-9e6a1d75ee14";//each integrator will have an unique clientId
            const countryCode = "RO";//country for which the plugin is used
            const langCode = "ro";//language of the plugin
            const city = "Sectorul 2";//User's default city to be displayed at start
            const county = "Bucuresti";//User's default county to be displayed at start
            const theme = "light";//theme of the plugin: light, dark
            const apiUsername = "apisupportTEST";//integrator LM Username
            const filters = [{ "showLockers": true }, { "showPudos": true }];//default filters for lockers
            const initialMapCenter = "Sectorul 2";//Where the map will be initially centered. Leave undefined to center on the user's favorite delivery point, if it exists.

            window.LockerPlugin.init({
                clientId: clientId,
                countryCode: countryCode,
                langCode: langCode,
                city: city,
                county: county,
                theme: theme,
                apiUsername: apiUsername,
                filters: filters,
                initialMapCenter: initialMapCenter
            });

            var pluginInstance = window.LockerPlugin.getInstance();

            const handleLockerInput = (msg: any) => {
                setOohName(msg.name);
                setValue('oohLastMile', msg.lockerId);
                pluginInstance.close();
            }

            pluginInstance.subscribe(handleLockerInput);
            pluginInstance.open();
        } else {
            setOohName(null);
            setValue('oohLastMile', 0);
        }
    };

    const handlePackageInput = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        let selectedPackage: number;

        switch (value) {
            case 'check-medium-package':
                selectedPackage = 0;
                break;
            case 'check-small-package':
                selectedPackage = 1;
                break;
            case 'check-large-package':
                selectedPackage = 2;
                break;
            default:
                selectedPackage = 0;
                break;
        }

        setValue('packageType', selectedPackage)
    };

    return (
        <Create mutationOptions={{ onSuccess }}>
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(handleComplete)}>
                    <FormWizard
                        shape="circle"
                        color="#027BCE"
                        onComplete={handleComplete}
                        onTabChange={tabChanged}
                        backButtonText='Înapoi'
                        nextButtonText='Înainte'
                    >
                        <FormWizard.TabContent title="Metodă livrare">
                            <h1>Unde livrăm coletul ?</h1>
                            <div>
                                <RadioGroup sx={{ display: 'flex', flexFlow: 'row', gap: '20px' }}>

                                    <Card sx={{ display: 'flex', alignItems: 'center', width: '45%' }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio value='check-easybox' onChange={handleServiceInput} name='radio-buttons' />
                                        </CardContent>
                                        <CardContent sx={{ flex: '2' }}>
                                            <h2>Livrare în easybox</h2>
                                            <p>Predare colet la curier și livrare în orice easybox din țară</p>
                                            <p style={{display: oohName === null ? 'none' : 'inline-block'}}>Easybox / PUDO selectat:<br /><b>{oohName}</b></p>
                                        </CardContent>
                                        <CardMedia sx={{ flex: '1' }}>
                                            <HouseIcon style={{ fontSize: '50' }} />
                                        </CardMedia>
                                    </Card>

                                    <Card sx={{ display: 'flex', alignItems: 'center', width: '45%' }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio value='check-address' onChange={handleServiceInput} name='radio-buttons' />
                                        </CardContent>
                                        <CardContent sx={{ flex: '2' }}>
                                            <h2>Livrare la adresă</h2>
                                            <p>Predare colet la curier și livrare la adresă</p>
                                        </CardContent>
                                        <CardMedia sx={{ flex: '1' }}>
                                            <AllInboxIcon style={{ fontSize: '50' }} />
                                        </CardMedia>
                                    </Card>

                                </RadioGroup>
                                <TextInput source="service" sx={{ display: 'none' }} />
                                <NumberInput source="oohLastMile" sx={{ display: 'none' }} />
                            </div>
                        </FormWizard.TabContent>

                        <FormWizard.TabContent 
                            title="Dimensiuni colet"
                        >
                            <h1>Specificații colet</h1>

                            <div>
                                <RadioGroup sx={{ display: 'flex', flexFlow: 'row', gap: '20px' }}>

                                    <Card sx={{ display: 'flex', alignItems: 'center', width: '30%' }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio value='check-small-package' onChange={handlePackageInput} name='radio-buttons' />
                                        </CardContent>
                                        <CardContent sx={{ flex: '2' }}>
                                            <h2>Colet S</h2>
                                            <p>max. 46 x 44 x 9 cm</p>
                                            <p>până la 4 kg</p>
                                        </CardContent>
                                        <CardMedia sx={{ flex: '1' }}>
                                            <ArchiveIcon style={{ fontSize: '50' }} />
                                        </CardMedia>
                                    </Card>

                                    <Card sx={{ display: 'flex', alignItems: 'center', width: '30%' }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio value='check-medium-package' onChange={handlePackageInput} name='radio-buttons' />
                                        </CardContent>
                                        <CardContent sx={{ flex: '2' }}>
                                            <h2>Colet M</h2>
                                            <p>max. 46 x 44 x 18 cm</p>
                                            <p>până la 9 kg</p>
                                        </CardContent>
                                        <CardMedia sx={{ flex: '1' }}>
                                            <ArchiveIcon style={{ fontSize: '50' }} />
                                        </CardMedia>
                                    </Card>

                                    <Card sx={{ display: 'flex', alignItems: 'center', width: '30%' }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio value='check-large-package' onChange={handlePackageInput} name='radio-buttons' />
                                        </CardContent>
                                        <CardContent sx={{ flex: '2' }}>
                                            <h2>Colet L</h2>
                                            <p>max. 46 x 44 x 38 cm</p>
                                            <p>până la 19 kg</p>
                                        </CardContent>
                                        <CardMedia sx={{ flex: '1' }}>
                                            <ArchiveIcon style={{ fontSize: '50' }} />
                                        </CardMedia>
                                    </Card>

                                </RadioGroup>
                                <NumberInput source="packageType" sx={{ display: 'none' }} />
                            </div>
                        </FormWizard.TabContent>

                        <FormWizard.TabContent title="Destinatar">
                            <h1>Cine va primi coletul ?</h1>
                            <p>Alege unul dintre clienții salvați:</p>

                            <div style={{ display: 'flex', flexFlow: 'column', alignItems: 'center' }}>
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
                            </div>
                        </FormWizard.TabContent>

                        <FormWizard.TabContent title="Produs">
                            <h1>Ce produs vom livra ?</h1>
                            <p>Alege unul dintre produsele salvate:</p>

                            <div style={{ display: 'flex', flexFlow: 'column', alignItems: 'center' }}>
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
                            </div>
                        </FormWizard.TabContent>

                        <FormWizard.TabContent title="Punct de ridicare">
                            <h1>De unde vom ridica produsul ?</h1>
                            <p>Alege unul dintre punctele de ridicare salvate:</p>

                            <div style={{ display: 'flex', flexFlow: 'column', alignItems: 'center' }}>
                                <ReferenceInput source="pickupPointId" reference="client/pickup-points">
                                    <AutocompleteInput
                                        optionText={(record) => `${record.alias} (ID: ${record.id})`}
                                        sx={{ width: '30%' }}
                                    />
                                </ReferenceInput>
                            </div>
                        </FormWizard.TabContent>

                        <FormWizard.TabContent title="Generare AWB">
                            <SaveButton label='Generează AWB'/>
                        </FormWizard.TabContent>

                    </FormWizard>
                </form>
            </FormProvider>
        </Create>
    );
};