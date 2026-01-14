import React, { useState, useEffect, useRef } from 'react';
import { DataTable, DataTablePageEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';
import { InputNumber, InputNumberValueChangeEvent } from 'primereact/inputnumber';
import { fetchArtworks, Artwork } from '../services/api';

export const ArtworksTable: React.FC = () => {
    // Data State
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [totalRecords, setTotalRecords] = useState<number>(0);

    // Pagination State
    const [first, setFirst] = useState<number>(0); // Row index (0-based)
    const [rows, setRows] = useState<number>(12);
    const [page, setPage] = useState<number>(1); // 1-based API page

    // Selection State: Global Set of Row Indices
    const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

    // UI State
    const overlayRef = useRef<OverlayPanel>(null);
    const [customSelectionCount, setCustomSelectionCount] = useState<number | null>(null);

    // Fetch Data
    const loadData = async (p: number, limit: number) => {
        setLoading(true);
        try {
            const data = await fetchArtworks(p, limit);
            setArtworks(data.data);
            setTotalRecords(data.pagination.total);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData(page, rows);
    }, [page, rows]);

    // Handle Pagination
    const onPageChange = (event: DataTablePageEvent) => {
        setFirst(event.first);
        setRows(event.rows);
        setPage((event.page || 0) + 1);
    };

    // Derive Selection for Current Page
    const selectedArtworks = artworks.filter((_, index) => {
        const globalIndex = (page - 1) * rows + index;
        return selectedIndices.has(globalIndex);
    });

    // Handle Selection Change (Manual & Page Checkbox)
    const onSelectionChange = (e: { value: Artwork[] }) => {
        const newSelectedItems: Artwork[] = e.value;
        const newSelectedSet = new Set(selectedIndices);

        // Define range for current page
        const start = (page - 1) * rows;
        const end = start + artworks.length;

        // 1. Remove all indices from current page range in the Set (Clean slate for this page)
        for (let i = start; i < end; i++) {
            newSelectedSet.delete(i);
        }

        // 2. Add indices for currently selected items
        newSelectedItems.forEach(item => {
            // Find index of this item in current 'artworks' array to calculate global index
           
            const localIndex = artworks.findIndex(a => a.id === item.id);
            if (localIndex !== -1) {
                newSelectedSet.add(start + localIndex);
            }
        });

        setSelectedIndices(newSelectedSet);
    };

    // Handle Custom Bulk Selection
    const handleCustomSubmit = () => {
        if (!customSelectionCount || customSelectionCount <= 0) return;

        const newSet = new Set(selectedIndices); // clone
        // Requirement: "user to custom select n number of rows"
        // Interpretation: Select first N rows globally? Or add N rows?
        
        for (let i = 0; i < customSelectionCount; i++) {
            newSet.add(i);
        }

        setSelectedIndices(newSet);
        overlayRef.current?.hide();
        setCustomSelectionCount(null);
    };

    return (
        <div className="card">
            <div className="header" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {/* Row Selection Overlay Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Button
                        icon="pi pi-chevron-down"
                        label="Custom Selection"
                        onClick={(e) => overlayRef.current?.toggle(e)}
                        className="p-button-outlined"
                    />

                    <OverlayPanel ref={overlayRef} showCloseIcon>
                        <div className="p-fluid">
                            <h4>Select Rows</h4>
                            <div className="field">
                                <InputNumber
                                    value={customSelectionCount}
                                    onValueChange={(e: InputNumberValueChangeEvent) => setCustomSelectionCount(e.value ?? null)}
                                    placeholder="Enter number of rows"
                                    min={0}
                                    max={totalRecords}
                                />
                            </div>
                            <Button label="Select" onClick={handleCustomSubmit} />
                        </div>
                    </OverlayPanel>

                    <span className="text-secondary">
                        {selectedIndices.size} rows selected
                    </span>
                </div>
            </div>

            <DataTable
                value={artworks}
                lazy
                paginator
                first={first}
                rows={rows}
                totalRecords={totalRecords}
                onPage={onPageChange}
                loading={loading}
                dataKey="id"
                selection={selectedArtworks}
                onSelectionChange={onSelectionChange}
                selectionMode="checkbox"
                tableStyle={{ minWidth: '50rem' }}
            >
                <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>

                {/* Required Fields: title, place_of_origin, artist_display, inscriptions, date_start, date_end */}
                <Column field="title" header="Title" style={{ width: '20%' }}></Column>
                <Column field="place_of_origin" header="Origin" style={{ width: '15%' }}></Column>
                <Column field="artist_display" header="Artist" style={{ width: '20%' }}></Column>
                <Column field="inscriptions" header="Inscriptions" style={{ width: '20%' }}
                    body={(rowData) => rowData.inscriptions || 'N/A'}></Column>
                <Column field="date_start" header="Start Date" style={{ width: '10%' }}></Column>
                <Column field="date_end" header="End Date" style={{ width: '10%' }}></Column>
            </DataTable>
        </div>
    );
};
