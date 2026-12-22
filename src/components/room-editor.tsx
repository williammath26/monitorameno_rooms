import { useState } from 'react';
import type { Tables } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { useClinic } from '@/components/clinic-store';
import { Editor, Field, Choice } from '@/components/clinic-forms';
import { statuses, assignedDoctor } from '@/lib/clinic-rules';
export function RoomEditor({ room, onClose }: { room?: Tables<'rooms'> | undefined; onClose: () => void }) {
 const { data, save, isRoom } = useClinic(); const [name,setName]=useState(room?.name ?? ''); const [specialty,setSpecialty]=useState(room?.specialty ?? ''); const [floor,setFloor]=useState(room?.floor ?? ''); const [status,setStatus]=useState(room?.status ?? 'available'); const [doctor,setDoctor]=useState(room?.current_doctor_id ?? 'none');
 return <Editor title={room ? `Editar ${room.name}` : 'Nova sala'} onClose={onClose} onSave={() => { const allocation={status,current_doctor_id:assignedDoctor(status,doctor==='none'?null:doctor)}; const value={name:name.trim(),specialty,floor,...allocation}; return save(() => room ? supabase.from('rooms').update(isRoom ? allocation : value).eq('id',room.id) : supabase.from('rooms').insert(value)); }}>{!isRoom&&<><Field label="Nome da sala" value={name} onChange={setName} required/><Field label="Especialidade" value={specialty} onChange={setSpecialty}/><Field label="Andar" value={floor} onChange={setFloor}/></>}<Choice label="Status" value={status} onChange={setStatus} options={Object.entries(statuses).map(([value,s])=>({value,label:s.label}))}/>{status==='occupied' && <Choice label="Médico responsável" value={doctor} onChange={setDoctor} options={[{value:'none',label:'Sem médico alocado'},...data.doctors.filter(d=>d.id===room?.current_doctor_id || (d.status==='active' && !data.rooms.some(r=>r.current_doctor_id===d.id))).map(d=>({value:d.id,label:d.name}))]}/>}</Editor>;
}
