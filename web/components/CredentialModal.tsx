import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { FormEvent } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useCredentialStore } from "@/store/credentials";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import type { CredentialField } from "@/lib/nodes";

type CredentialModalProps = {
	open: boolean;
	service: string;
	onOpenChange: (val: boolean) => void;
	credentialFields: CredentialField[];
};

export const CredentialModal = ({
	service,
	open,
	onOpenChange,
	credentialFields,
}: CredentialModalProps) => {
	const { addCredentials } = useCredentialStore();

	const saveCredentials = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const formData = new FormData(e.currentTarget);
		const credentials = credentialFields.map((f) => ({
			name: f.name,
			value: formData.get(f.name) as string,
		}));

		addCredentials({ service, info: credentials });
		toast.success("Credentials Saved");
		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<VisuallyHidden>
					<DialogTitle>Add Credentials for {service}</DialogTitle>
				</VisuallyHidden>
				<form
					onSubmit={saveCredentials}
					className="flex flex-col gap-4"
					action=""
				>
					<div>
						<h1 className="text-primary text-xl"> New Credentials</h1>
						<p className="text-muted-foreground">
							Add credentials for the required tool such to enable services.
						</p>
					</div>
					{credentialFields.map((f,i) => (
						<div key={i} className="flex flex-col gap-2">
							<Label htmlFor={f.name}>
								{f.label}
								{f.required && <span className="text-destructive ml-1">*</span>}
							</Label>
							<Input
								type={f.type}
								name={f.name}
								required={f.required ?? false}
								placeholder={f.placeholder}
								onKeyDown={(e) => e.stopPropagation()}
							/>
						</div>
					))}
					<Button
						className="w-fit"
						variant={"default"}
						type="submit"
						//onclick => execute task
					>
						Save
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
};
