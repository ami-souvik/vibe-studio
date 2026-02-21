'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Stage, Layer, Rect, Text, Group, Line, Circle } from 'react-konva';
import {
    Square,
    MousePointer2,
    DoorOpen,
    BoxSelect,
    Maximize,
    Trash2,
    Type,
    Save,
    Download,
    Plus,
    Minus,
    Grid3X3,
    FileDown,
    Map,
    Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/core';
import { Input } from '@/components/ui/core';
import { v4 as uuidv4 } from 'uuid';
import { RoomData, ComponentData, FloorPlan } from '@/lib/types/index';
import { saveFloorPlan } from '@/lib/actions/floor-plan-actions';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import jsPDF from 'jspdf';

type Mode = 'SELECT' | 'ROOM' | 'DOOR' | 'WINDOW';

export function FloorPlanDesigner({
    projectId,
    initialData,
    onSaveSuccess
}: {
    projectId: string,
    initialData?: FloorPlan,
    onSaveSuccess?: () => void
}) {
    const [rooms, setRooms] = useState<RoomData[]>(initialData?.data?.rooms || []);
    const [components, setComponents] = useState<ComponentData[]>(initialData?.data?.components || []);
    const [mode, setMode] = useState<Mode>('SELECT');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isSaving, setIsSaving] = useState(false);
    const [planName, setPlanName] = useState(initialData?.name || 'Untitled Floor Plan');

    // Canvas ref for export
    const stageRef = useRef<any>(null);

    // Grid settings
    const gridSize = 20;
    const canvasSize = 2000;

    const totalCarpetArea = useMemo(() => {
        return rooms.reduce((sum, r) => sum + r.area, 0);
    }, [rooms]);

    // Add a new room
    const addRoom = () => {
        const id = `room_${uuidv4().slice(0, 8)}`;
        const newRoom: RoomData = {
            id,
            name: 'New Room',
            x: 100,
            y: 100,
            width: 200,
            height: 150,
            area: 300 // default area based on px (scaled later)
        };
        setRooms([...rooms, newRoom]);
        setSelectedId(id);
        setMode('SELECT');
    };

    // Add a component (door/window)
    const addComponent = (type: 'DOOR' | 'WINDOW') => {
        const id = `comp_${uuidv4().slice(0, 8)}`;
        const newComp: ComponentData = {
            id,
            type,
            x: 150,
            y: 150,
            width: type === 'DOOR' ? 40 : 60,
            height: 10,
            rotation: 0
        };
        setComponents([...components, newComp]);
        setSelectedId(id);
        setMode('SELECT');
    };

    const handleDelete = () => {
        if (!selectedId) return;
        setRooms(rooms.filter(r => r.id !== selectedId));
        setComponents(components.filter(c => c.id !== selectedId));
        setSelectedId(null);
    };

    const handleSave = async () => {
        setIsSaving(true);
        const result = await saveFloorPlan({
            id: initialData?.id,
            projectId,
            name: planName,
            data: { rooms, components },
            totalArea: totalCarpetArea
        });

        if (result.success) {
            toast.success('Floor plan saved successfully');
            onSaveSuccess?.();
        } else {
            toast.error('Failed to save floor plan');
        }
        setIsSaving(false);
    };

    const handleExportPNG = () => {
        if (!stageRef.current) return;
        const uri = stageRef.current.toDataURL();
        const link = document.createElement('a');
        link.download = `${planName}.png`;
        link.href = uri;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExportPDF = () => {
        if (!stageRef.current) return;
        const uri = stageRef.current.toDataURL();
        const pdf = new jsPDF('landscape', 'px', [1000, 800]);
        pdf.addImage(uri, 'PNG', 0, 0, 1000, 800);
        pdf.save(`${planName}.pdf`);
    };

    const handleWheel = (e: any) => {
        e.evt.preventDefault();
        const scaleBy = 1.05;
        const stage = e.target.getStage();
        const oldScale = stage.scaleX();

        const mousePointTo = {
            x: stage.getPointerPosition().x / oldScale - stage.x() / oldScale,
            y: stage.getPointerPosition().y / oldScale - stage.y() / oldScale,
        };

        const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;

        setScale(newScale);
        setPosition({
            x: (stage.getPointerPosition().x / newScale - mousePointTo.x) * newScale,
            y: (stage.getPointerPosition().y / newScale - mousePointTo.y) * newScale,
        });
    };

    const updateRoom = (id: string, updates: Partial<RoomData>) => {
        setRooms(rooms.map(r => r.id === id ? { ...r, ...updates } : r));
    };

    const updateComponent = (id: string, updates: Partial<ComponentData>) => {
        setComponents(components.map(c => c.id === id ? { ...c, ...updates } : c));
    };

    const selectedRoom = rooms.find(r => r.id === selectedId);
    const selectedComp = components.find(c => c.id === selectedId);

    return (
        <div className="-m-4 flex flex-col h-screen overflow-hidden bg-white shadow-xl">
            {/* Top Bar */}
            <div className="flex items-center justify-between p-2 border-b bg-slate-50/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="bg-primary/10 p-2 rounded-lg">
                        <Map className="h-5 w-5 text-primary" />
                    </div>
                    <Input
                        value={planName}
                        onChange={e => setPlanName(e.target.value)}
                        className="font-bold text-lg bg-transparent border-none focus-visible:ring-1 max-w-[300px]"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-white border rounded-lg shadow-sm mr-2">
                        <Button variant="ghost" size="icon" onClick={() => setScale(s => s * 1.1)} className="h-8 w-8 hover:bg-slate-100"><Plus className="h-4 w-4" /></Button>
                        <div className="flex items-center px-2 text-xs font-medium text-slate-500 min-w-[50px] justify-center">{Math.round(scale * 100)}%</div>
                        <Button variant="ghost" size="icon" onClick={() => setScale(s => s / 1.1)} className="h-8 w-8 hover:bg-slate-100"><Minus className="h-4 w-4" /></Button>
                    </div>

                    <Button variant="outline" size="sm" onClick={handleExportPNG} className="gap-2 shadow-sm">
                        <Download className="h-4 w-4" /> PNG
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2 shadow-sm">
                        <FileDown className="h-4 w-4" /> PDF
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving} className="gap-2 shadow-md gradient-primary">
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save Draft
                    </Button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden relative">
                {/* Left Sidebar - Tools */}
                <div className="w-12 bg-slate-50/50 backdrop-blur-sm border-r flex flex-col items-center py-4 gap-6 z-10">
                    <TooltipProvider delayDuration={0}>
                        <div className="flex flex-col gap-4">
                            <ToolButton active={mode === 'SELECT'} onClick={() => setMode('SELECT')} icon={MousePointer2} label="Select" />
                            <div className="h-px w-8 bg-slate-200 mx-auto my-1" />
                            <ToolButton active={mode === 'ROOM'} onClick={addRoom} icon={Square} label="Add Room" />
                            <ToolButton active={mode === 'DOOR'} onClick={() => addComponent('DOOR')} icon={DoorOpen} label="Add Door" />
                            <ToolButton active={mode === 'WINDOW'} onClick={() => addComponent('WINDOW')} icon={Grid3X3} label="Add Window" />
                        </div>
                    </TooltipProvider>

                    <div className="mt-auto">
                        <TooltipProvider delayDuration={0}>
                            <ToolButton active={false} onClick={handleDelete} icon={Trash2} label="Delete" className="text-red-500 hover:bg-red-50" />
                        </TooltipProvider>
                    </div>
                </div>

                {/* Canvas Area */}
                <div className="flex-1 bg-slate-200/50 relative overflow-hidden group">
                    <Stage
                        width={1000}
                        height={800}
                        scaleX={scale}
                        scaleY={scale}
                        x={position.x}
                        y={position.y}
                        draggable={mode === 'SELECT'}
                        onWheel={handleWheel}
                        onClick={(e) => {
                            if (e.target === e.target.getStage()) {
                                setSelectedId(null);
                            }
                        }}
                        ref={stageRef}
                        className="cursor-crosshair group-active:cursor-grabbing"
                    >
                        <Layer>
                            {/* Grid Background */}
                            {Array.from({ length: 100 }).map((_, i) => (
                                <React.Fragment key={i}>
                                    <Line points={[i * gridSize, 0, i * gridSize, canvasSize]} stroke="#e2e8f0" strokeWidth={1} />
                                    <Line points={[0, i * gridSize, canvasSize, i * gridSize]} stroke="#e2e8f0" strokeWidth={1} />
                                </React.Fragment>
                            ))}

                            {/* Rooms */}
                            {rooms.map((room) => (
                                <Group
                                    key={room.id}
                                    draggable={selectedId === room.id}
                                    x={room.x}
                                    y={room.y}
                                    onDragEnd={(e) => {
                                        const x = Math.round(e.target.x() / gridSize) * gridSize;
                                        const y = Math.round(e.target.y() / gridSize) * gridSize;
                                        updateRoom(room.id, { x, y });
                                    }}
                                    onClick={(e) => {
                                        e.cancelBubble = true;
                                        setSelectedId(room.id);
                                    }}
                                >
                                    <Rect
                                        width={room.width}
                                        height={room.height}
                                        fill={selectedId === room.id ? "rgba(59, 130, 246, 0.15)" : "rgba(255, 255, 255, 0.9)"}
                                        stroke={selectedId === room.id ? "#3b82f6" : "#475569"}
                                        strokeWidth={selectedId === room.id ? 3 : 2}
                                        cornerRadius={4}
                                        shadowBlur={selectedId === room.id ? 10 : 0}
                                        shadowColor="rgba(0,0,0,0.1)"
                                    />
                                    <Text
                                        text={room.name}
                                        fontSize={14}
                                        fontStyle="bold"
                                        fill="#1e293b"
                                        x={10}
                                        y={10}
                                    />
                                    <Text
                                        text={`${Math.round(room.width / 40 * 10) / 10}ft x ${Math.round(room.height / 40 * 10) / 10}ft`}
                                        fontSize={11}
                                        fill="#64748b"
                                        x={10}
                                        y={28}
                                    />
                                    <Text
                                        text={`${room.area} Sq.Ft`}
                                        fontSize={10}
                                        fontStyle="bold"
                                        fill="#3b82f6"
                                        x={10}
                                        y={room.height - 20}
                                    />

                                    {/* Resize Handles (Simplified) */}
                                    {selectedId === room.id && (
                                        <Circle
                                            x={room.width}
                                            y={room.height}
                                            radius={6}
                                            fill="#3b82f6"
                                            draggable
                                            onDragMove={(e) => {
                                                const w = Math.max(gridSize, Math.round(e.target.x() / gridSize) * gridSize);
                                                const h = Math.max(gridSize, Math.round(e.target.y() / gridSize) * gridSize);
                                                updateRoom(room.id, {
                                                    width: w,
                                                    height: h,
                                                    area: Math.round((w / 40) * (h / 40) * 100) / 100 * 100 // simplified calc
                                                });
                                                e.target.x(w);
                                                e.target.y(h);
                                            }}
                                        />
                                    )}
                                </Group>
                            ))}

                            {/* Components (Doors/Windows) */}
                            {components.map((comp) => (
                                <Group
                                    key={comp.id}
                                    draggable={selectedId === comp.id}
                                    x={comp.x}
                                    y={comp.y}
                                    rotation={comp.rotation}
                                    onDragEnd={(e) => {
                                        updateComponent(comp.id, {
                                            x: Math.round(e.target.x() / gridSize) * gridSize,
                                            y: Math.round(e.target.y() / gridSize) * gridSize
                                        });
                                    }}
                                    onClick={(e) => {
                                        e.cancelBubble = true;
                                        setSelectedId(comp.id);
                                    }}
                                >
                                    <Rect
                                        width={comp.width}
                                        height={comp.height}
                                        fill={comp.type === 'DOOR' ? "#ea580c" : "#0ea5e9"}
                                        stroke="#1e293b"
                                        strokeWidth={1}
                                        opacity={0.8}
                                    />
                                    {comp.type === 'DOOR' && (
                                        <Line
                                            points={[0, 0, 0, -comp.width]}
                                            stroke="#ea580c"
                                            strokeWidth={2}
                                            dash={[4, 4]}
                                        />
                                    )}
                                </Group>
                            ))}
                        </Layer>
                    </Stage>

                    {/* Overlay Info */}
                    <div className="absolute bottom-6 left-6 p-4 bg-white/90 backdrop-blur-md rounded-xl border border-blue-100 shadow-xl z-10 flex flex-col gap-1">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Property Insights</div>
                        <div className="flex items-end gap-2">
                            <span className="text-2xl font-black text-slate-900">{totalCarpetArea.toLocaleString()}</span>
                            <span className="text-xs font-bold text-blue-600 mb-1">TOTAL SQ.FT</span>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar - Properties */}
                <div className="w-80 border-l bg-slate-50/50 backdrop-blur-sm p-4 overflow-y-auto z-10">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <BoxSelect className="h-4 w-4" /> Properties
                    </h3>

                    {selectedId ? (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            {selectedRoom ? (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Room Name</label>
                                        <Input
                                            value={selectedRoom.name}
                                            onChange={e => updateRoom(selectedRoom.id, { name: e.target.value })}
                                            className="bg-white"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Width (px)</label>
                                            <Input
                                                type="number"
                                                value={selectedRoom.width}
                                                onChange={e => updateRoom(selectedRoom.id, { width: Number(e.target.value) })}
                                                className="bg-white"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Height (px)</label>
                                            <Input
                                                type="number"
                                                value={selectedRoom.height}
                                                onChange={e => updateRoom(selectedRoom.id, { height: Number(e.target.value) })}
                                                className="bg-white"
                                            />
                                        </div>
                                    </div>
                                    <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                                        <div className="text-xs text-primary font-bold uppercase mb-1">Calculated Area</div>
                                        <div className="text-xl font-black text-primary">{selectedRoom.area} Sq.Ft</div>
                                    </div>
                                </>
                            ) : selectedComp ? (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Type</label>
                                        <div className="font-bold text-slate-700">{selectedComp.type}</div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Rotation</label>
                                        <input
                                            type="range" min="0" max="360"
                                            value={selectedComp.rotation}
                                            onChange={e => updateComponent(selectedComp.id, { rotation: Number(e.target.value) })}
                                            className="w-full accent-primary"
                                        />
                                    </div>
                                </>
                            ) : null}

                            <Button
                                variant="outline"
                                className="w-full text-red-500 border-red-100 hover:bg-red-50 gap-2 mt-8"
                                onClick={handleDelete}
                            >
                                <Trash2 className="h-4 w-4" /> Delete Element
                            </Button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                            <div className="bg-slate-100 p-4 rounded-full">
                                <MousePointer2 className="h-8 w-8 text-slate-300" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900">No selection</h4>
                                <p className="text-xs text-slate-500 mt-1 max-w-[200px]">Click on a room or component to edit its properties</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function ToolButton({ active, onClick, icon: Icon, label, className = "" }: { active: boolean, onClick: () => void, icon: any, label: string, className?: string }) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant={active ? "default" : "ghost"}
                    size="icon"
                    onClick={onClick}
                    className={cn(
                        "h-8 w-8 rounded transition-all shadow-sm",
                        active && "shadow-blue-200 shadow-md",
                        !active && "text-slate-500 hover:bg-white hover:text-primary hover:shadow-md",
                        className
                    )}
                >
                    <Icon className="h-6 w-6" />
                </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
                {label}
            </TooltipContent>
        </Tooltip>
    );
}


import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
