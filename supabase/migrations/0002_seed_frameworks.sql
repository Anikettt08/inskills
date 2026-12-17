insert into framework(framework_id, name, version, effective_from, notes) values
 ('C1_Dinesh_LF_attendance15','Course 1 (Year 1 Sem 1) - LIVE','1.0','2026-01-01','5 roles, 650 max; baseline 1325'),
 ('C2_Dinesh_noLF_attendance15','Course 2 (Year 1 Sem 2) - LIVE','1.0','2026-01-01','LF dropped; caps assumed 3 (OPEN QUESTION); baseline 1185'),
 ('Y2_Revised_v1','Year 2 Revised - INACTIVE','1.0',null,'Configured for completeness; no live course');

insert into framework_config(framework_id, key, value) select f, k, v from (values
 -- C1
 ('C1_Dinesh_LF_attendance15','roles','SL,AF,SR,TL,LF'),
 ('C1_Dinesh_LF_attendance15','role.SL.multiplier','10'),('C1_Dinesh_LF_attendance15','role.SL.cap','3'),
 ('C1_Dinesh_LF_attendance15','role.AF.multiplier','10'),('C1_Dinesh_LF_attendance15','role.AF.cap','3'),
 ('C1_Dinesh_LF_attendance15','role.SR.multiplier','10'),('C1_Dinesh_LF_attendance15','role.SR.cap','3'),
 ('C1_Dinesh_LF_attendance15','role.TL.multiplier','8'),('C1_Dinesh_LF_attendance15','role.TL.cap','3'),
 ('C1_Dinesh_LF_attendance15','role.LF.multiplier','8'),('C1_Dinesh_LF_attendance15','role.LF.cap','2'),
 ('C1_Dinesh_LF_attendance15','attendance.per_session','15'),('C1_Dinesh_LF_attendance15','baseline_sessions','15'),
 ('C1_Dinesh_LF_attendance15','module.count','3'),('C1_Dinesh_LF_attendance15','module.max','50'),
 ('C1_Dinesh_LF_attendance15','final.traits_max','34'),('C1_Dinesh_LF_attendance15','final.proactiveness_max','33'),('C1_Dinesh_LF_attendance15','final.initiative_max','33'),
 ('C1_Dinesh_LF_attendance15','discretionary.max','100'),('C1_Dinesh_LF_attendance15','project.max','100'),('C1_Dinesh_LF_attendance15','special.max','0'),
 ('C1_Dinesh_LF_attendance15','tier.diamond.pct','70'),('C1_Dinesh_LF_attendance15','tier.gold.pct','60'),('C1_Dinesh_LF_attendance15','tier.silver.pct','50'),
 ('C1_Dinesh_LF_attendance15','tier.bronze.pct','25'),('C1_Dinesh_LF_attendance15','tier.participation.pct','13.64'),
 -- C2
 ('C2_Dinesh_noLF_attendance15','roles','SL,AF,SR,TL'),
 ('C2_Dinesh_noLF_attendance15','role.SL.multiplier','10'),('C2_Dinesh_noLF_attendance15','role.SL.cap','3'),
 ('C2_Dinesh_noLF_attendance15','role.AF.multiplier','10'),('C2_Dinesh_noLF_attendance15','role.AF.cap','3'),
 ('C2_Dinesh_noLF_attendance15','role.SR.multiplier','10'),('C2_Dinesh_noLF_attendance15','role.SR.cap','3'),
 ('C2_Dinesh_noLF_attendance15','role.TL.multiplier','8'),('C2_Dinesh_noLF_attendance15','role.TL.cap','3'),
 ('C2_Dinesh_noLF_attendance15','attendance.per_session','15'),('C2_Dinesh_noLF_attendance15','baseline_sessions','11'),
 ('C2_Dinesh_noLF_attendance15','module.count','3'),('C2_Dinesh_noLF_attendance15','module.max','50'),
 ('C2_Dinesh_noLF_attendance15','final.traits_max','34'),('C2_Dinesh_noLF_attendance15','final.proactiveness_max','33'),('C2_Dinesh_noLF_attendance15','final.initiative_max','33'),
 ('C2_Dinesh_noLF_attendance15','discretionary.max','100'),('C2_Dinesh_noLF_attendance15','project.max','100'),('C2_Dinesh_noLF_attendance15','special.max','0'),
 ('C2_Dinesh_noLF_attendance15','tier.diamond.pct','70'),('C2_Dinesh_noLF_attendance15','tier.gold.pct','60'),('C2_Dinesh_noLF_attendance15','tier.silver.pct','50'),
 ('C2_Dinesh_noLF_attendance15','tier.bronze.pct','25'),('C2_Dinesh_noLF_attendance15','tier.participation.pct','13.64'),
 -- Y2
 ('Y2_Revised_v1','roles','SL,AF,SR,TL'),
 ('Y2_Revised_v1','role.SL.multiplier','10'),('Y2_Revised_v1','role.SL.cap','2'),
 ('Y2_Revised_v1','role.AF.multiplier','10'),('Y2_Revised_v1','role.AF.cap','2'),
 ('Y2_Revised_v1','role.SR.multiplier','10'),('Y2_Revised_v1','role.SR.cap','2'),
 ('Y2_Revised_v1','role.TL.multiplier','8'),('Y2_Revised_v1','role.TL.cap','3'),
 ('Y2_Revised_v1','attendance.per_session','0'),('Y2_Revised_v1','baseline_sessions','0'),
 ('Y2_Revised_v1','module.count','0'),('Y2_Revised_v1','project.max','100'),('Y2_Revised_v1','special.max','300'),
 ('Y2_Revised_v1','special.lqa_max','200'),('Y2_Revised_v1','special.sig_max','100'),
 ('Y2_Revised_v1','tier.diamond.pct','75'),('Y2_Revised_v1','tier.diamond.denom','820'),('Y2_Revised_v1','tier.diamond.requires_special','true'),
 ('Y2_Revised_v1','tier.gold.pct','50'),('Y2_Revised_v1','tier.gold.denom','520'),
 ('Y2_Revised_v1','tier.silver.pct','40'),('Y2_Revised_v1','tier.silver.denom','520'),
 ('Y2_Revised_v1','tier.bronze.pct','25'),('Y2_Revised_v1','tier.bronze.denom','520')
) as x(f,k,v);
