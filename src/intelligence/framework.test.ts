import {expect,it} from 'vitest'
import {value,LOGIC} from './framework'
import data from '../../public/data/observatory.json'
import type {Data} from '../types'
it('does not provide an affordability value from unmatched medians',()=>expect(value(data as unknown as Data,'rentShare','LGA37310')).toBeNull())
it('keeps scenario exceedance out of programme success criteria',()=>expect(JSON.stringify(LOGIC)).not.toContain('within or above the projection range'))
