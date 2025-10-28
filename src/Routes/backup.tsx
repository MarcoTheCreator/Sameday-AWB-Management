/* return (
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
    ); */