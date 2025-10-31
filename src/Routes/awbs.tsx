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

    const { data: clientData } = useGetOne('clients', { id: selectedClientId });
    const { data: productData } = useGetOne('products', { id: selectedProductId });
    const [create] = useCreate();

    const methods = useForm({shouldUnregister: false});
    const { register, watch, setValue } = methods;
    const selectedService = watch('service');
    const selectedPackageType = watch('packageType');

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
        console.log(data);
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

    const isClientSelected = () => {
        const clientId = methods.getValues('clientId');
        const result: boolean = clientId === undefined ? false : true;

        return result;
    }

    const isProductSelected = () => {
        const productId = methods.getValues('productId');
        const result: boolean = productId === undefined ? false : true;

        return result;
    }

    const isPickupPointSelected = () => {
        const pickupPointId = methods.getValues('pickupPointId');
        const result: boolean = pickupPointId === undefined ? false : true;

        return result;
    }

    const tabChangeErrMsg = () => {
        notify('Te rugăm să alegi opțiunea dorită!', {type: 'error'});
    }

    const handleServiceInput = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setValue('service', value);

        if (value === '15') {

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
                setValue('service', value);
            }

            pluginInstance.subscribe(handleLockerInput);
            pluginInstance.open();
        } else {
            setOohName(null);
            setValue('oohLastMile', 0);
        }
    };

    return (
        <Create mutationOptions={{ onSuccess }}>
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(handleComplete)} style={{backgroundColor: '#d9f2fc'}}>
                    <FormWizard
                        shape="circle"
                        color="#027BCE"
                        onComplete={handleComplete}
                        onTabChange={tabChanged}
                        backButtonText='Înapoi'
                        nextButtonText='Înainte'
                        finishButtonText='Gata'
                    >
                        <FormWizard.TabContent title="Metodă livrare" icon="ti-truck">
                            <h1>Unde livrăm coletul ?</h1>
                            <div>
                                <RadioGroup 
                                    sx={{ display: 'flex', flexFlow: 'row', gap: '20px' }}
                                    aria-required="true"
                                    name='service'
                                    value={selectedService || ''}
                                    onChange={handleServiceInput}
                                >
                                    <Card
                                        sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            width: '45%',
                                            border: selectedService === '15' ? '5px solid #027BCE' : '2px solid transparent',
                                            borderRadius: '10px',
                                            boxShadow: selectedService === '15' ? '0 0 10px rgba(2,123,206,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                                            transition: 'all 0.2s ease'
                                        }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio
                                                {...register('service')} 
                                                value='15'
                                                checked={selectedService === '15'}
                                            />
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

                                    <Card 
                                        sx={{ 
                                            display: 'flex',
                                            alignItems: 'center',
                                            width: '45%',
                                            border: selectedService === '7' ? '5px solid #027BCE' : '2px solid transparent',
                                            borderRadius: '10px',
                                            boxShadow: selectedService === '7' ? '0 0 10px rgba(2,123,206,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                                            transition: 'all 0.2s ease'
                                        }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio
                                                {...register('service')}
                                                value='7'
                                                checked={selectedService === '7'}
                                            />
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
                                <NumberInput source="oohLastMile" sx={{ display: 'none' }} />
                            </div>
                        </FormWizard.TabContent>

                        <FormWizard.TabContent 
                            title="Dimensiuni colet"
                            isValid={selectedService === undefined ? false : true}
                            validationError={tabChangeErrMsg}
                            icon="ti-package"
                        >
                            <h1>Specificații colet</h1>

                            <div>
                                <RadioGroup 
                                    sx={{ display: 'flex', flexFlow: 'row', gap: '20px' }}
                                    aria-required="true"
                                    name='packageType'
                                    value={selectedPackageType || ''}
                                    onChange={(e) => setValue('packageType', e.target.value)}
                                >
                                    <Card 
                                        sx={{ 
                                            display: 'flex',
                                            alignItems: 'center',
                                            width: '30%',
                                            border: selectedPackageType === '1' ? '5px solid #027BCE' : '2px solid transparent',
                                            borderRadius: '10px',
                                            boxShadow: selectedPackageType === '1' ? '0 0 10px rgba(2,123,206,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                                            transition: 'all 0.2s ease'
                                        }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio
                                                {...register('packageType')}
                                                value='1'// small package
                                                checked={selectedPackageType === '1'}
                                            />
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

                                    <Card 
                                        sx={{ 
                                            display: 'flex',
                                            alignItems: 'center',
                                            width: '30%',
                                            border: selectedPackageType === '0' ? '5px solid #027BCE' : '2px solid transparent',
                                            borderRadius: '10px',
                                            boxShadow: selectedPackageType === '0' ? '0 0 10px rgba(2,123,206,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                                            transition: 'all 0.2s ease'
                                        }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio 
                                                {...register('packageType')}
                                                value='0' // medium package
                                                checked={selectedPackageType === '0'}
                                            />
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

                                    <Card 
                                        sx={{ 
                                            display: 'flex',
                                            alignItems: 'center',
                                            width: '30%',
                                            border: selectedPackageType === '2' ? '5px solid #027BCE' : '2px solid transparent',
                                            borderRadius: '10px',
                                            boxShadow: selectedPackageType === '2' ? '0 0 10px rgba(2,123,206,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                                            transition: 'all 0.2s ease'
                                        }}>
                                        <CardContent sx={{ flex: '1' }}>
                                            <Radio 
                                                {...register('packageType')}
                                                value='2' // large package
                                                checked={selectedPackageType === '2'}
                                            />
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
                            </div>
                        </FormWizard.TabContent>

                        <FormWizard.TabContent 
                            title="Destinatar"
                            isValid={selectedPackageType === undefined ? false : true}
                            validationError={tabChangeErrMsg}
                            icon="ti-user"
                        >
                            <h1>Cine va primi coletul ?</h1>
                            <p>Alege unul dintre clienții salvați:</p>

                            <div style={{ display: 'flex', flexFlow: 'column', alignItems: 'center' }}>
                                <ReferenceInput source="clientId" reference="clients">
                                    <AutocompleteInput
                                        onChange={handleClientChange}
                                        optionText={(record) => `${record.name} (${record.email})`}
                                        sx={{ width: '30%' }}
                                        isRequired={true}
                                        disableClearable={true}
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

                        <FormWizard.TabContent 
                            title="Produs"
                            isValid={isClientSelected()}
                            validationError={tabChangeErrMsg}
                            icon="ti-shopping-cart"
                        >
                            <h1>Ce produs vom livra ?</h1>
                            <p>Alege unul dintre produsele salvate:</p>

                            <div style={{ display: 'flex', flexFlow: 'column', alignItems: 'center' }}>
                                <ReferenceInput source="productId" reference="products">
                                    <AutocompleteInput
                                        onChange={handleProductChange}
                                        optionText={(record) => `${record.name} (${record.price} RON)`}
                                        sx={{ width: '30%' }}
                                        isRequired={true}
                                        disableClearable={true}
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

                        <FormWizard.TabContent 
                            title="Punct de ridicare"
                            isValid={isProductSelected()}
                            validationError={tabChangeErrMsg}
                            icon="ti-location-pin"
                        >
                            <h1>De unde vom ridica produsul ?</h1>
                            <p>Alege unul dintre punctele de ridicare salvate:</p>

                            <div style={{ display: 'flex', flexFlow: 'column', alignItems: 'center' }}>
                                <ReferenceInput source="pickupPointId" reference="client/pickup-points">
                                    <AutocompleteInput
                                        optionText={(record) => `${record.alias} (ID: ${record.id})`}
                                        sx={{ width: '30%' }}
                                        isRequired={true}
                                        disableClearable={true}
                                    />
                                </ReferenceInput>
                            </div>
                        </FormWizard.TabContent>

                        <FormWizard.TabContent 
                            title="Generare AWB"
                            isValid={isPickupPointSelected()}
                            validationError={tabChangeErrMsg}
                            icon="ti-save"
                        >
                            <SaveButton label='Generează AWB'/>
                        </FormWizard.TabContent>

                    </FormWizard>
                    <style>{`
                        @import url("https://cdn.jsdelivr.net/gh/lykmapipo/themify-icons@0.1.2/css/themify-icons.css");
                    `}</style>
                </form>
            </FormProvider>
        </Create>
    );
};