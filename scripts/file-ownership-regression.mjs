import assert from 'node:assert/strict';
import {callerOwnsPrivateFile} from '../base44/shared/fileOwnership.ts';
const me={id:'user-a',email:'a@example.invalid'},uri='private/resume-a.pdf';
function client(owners){return {asServiceRole:{entities:{GAINIdentity:{filter:async()=>[{gain_id:'GAIN-a'}]},MemberProfile:{filter:async()=>[{resume_url:uri}]},PrivateFileOwner:{filter:async q=>q.file_uri===uri?owners:[]}}}};}
assert.equal(await callerOwnsPrivateFile(client([]),me,uri),false);
assert.equal(await callerOwnsPrivateFile(client([{owner_email:'b@example.invalid',gain_id:'GAIN-b'}]),me,uri),false);
assert.equal(await callerOwnsPrivateFile(client([{owner_email:'A@EXAMPLE.INVALID'}]),me,uri),true);
assert.equal(await callerOwnsPrivateFile(client([{gain_id:'GAIN-a'}]),me,uri),true);
assert.equal(await callerOwnsPrivateFile(client([{owner_email:'b@example.invalid'}]),me,'private/foreign.pdf'),false);
console.log('PASS private resume ownership ledger: missing, foreign, own-email, own-identity, unrelated URI; editable profile URL grants no access');
