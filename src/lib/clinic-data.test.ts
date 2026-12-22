import { describe, expect, it } from 'vitest';
import { assignedDoctor, canManageUsers, ticketLabel, roles } from './clinic-rules';
describe('Clinic business rules',()=>{
 it('clears allocation when available',()=>expect(assignedDoctor('available','doctor-id')).toBeNull());
 it('clears allocation in maintenance',()=>expect(assignedDoctor('maintenance','doctor-id')).toBeNull());
 it('preserves the doctor in occupied rooms',()=>expect(assignedDoctor('occupied','doctor-id')).toBe('doctor-id'));
 it('pending remains an open ticket',()=>expect(ticketLabel({status:'open',is_pending:true})).toBe('Pendentes'));
 it('resolved tickets cannot display pending',()=>expect(ticketLabel({status:'resolved',is_pending:true})).toBe('Resolvidos'));
 it('ordinary open tickets display as open',()=>expect(ticketLabel({status:'open',is_pending:false})).toBe('Abertos'));
 it('only admin true permits managing users',()=>{expect(canManageUsers({is_admin:false})).toBe(false);expect(canManageUsers({is_admin:true})).toBe(true);expect(canManageUsers(null)).toBe(false);});
 it('supports the employee roles and the room account',()=>expect(Object.keys(roles)).toEqual(['superuser','administrativo','medico','enfermeiro','auxiliar','ti','sala']));
});
