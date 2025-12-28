-- Allow authenticated users to create a company
CREATE POLICY "Authenticated users can create companies"
ON public.companies
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Allow company members to delete their company
CREATE POLICY "Owners can delete company"
ON public.companies
FOR DELETE
USING (has_role(auth.uid(), id, 'owner'::app_role));